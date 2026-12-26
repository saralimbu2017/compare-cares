require "spec_helper"

RSpec.describe "Home approval" do
  # --- Visibility ---------------------------------------------------------

  describe "pending and rejected homes are hidden from public API routes" do
    %w[pending rejected].each do |status|
      context "with status #{status}" do
        let!(:home) { create_aged_care(name: "Hidden Home", location: "Secret Suburb", status: status) }

        it "is absent from GET /api/v1/facilities" do
          get "/api/v1/facilities?suburb=Secret+Suburb"
          expect(json_body["facilities"]).to be_empty
        end

        it "returns 404 from GET /api/v1/facilities/:id" do
          get "/api/v1/facilities/#{home.id}"
          expect(last_response.status).to eq(404)
        end

        it "is absent from GET /api/v1/suburbs" do
          get "/api/v1/suburbs?q=secret"
          expect(json_body["suburbs"]).not_to include("Secret Suburb")
        end
      end
    end
  end

  describe "pending homes are hidden from the old page routes" do
    let!(:pending_home) { create_aged_care(name: "Invisible Home", location: "North Melbourne", status: "pending") }

    it "is absent from POST /listings" do
      post "/listings", location: "North Melbourne"
      expect(last_response.body).not_to include("Invisible Home")
    end

    it "is absent from the GET /compare dropdown" do
      get "/compare"
      expect(last_response.body).not_to include("Invisible Home")
    end

    it "is excluded from POST /compare results" do
      post "/compare", ids_selected: pending_home.id.to_s
      expect(last_response.body).not_to include("Invisible Home")
    end

    it "is absent from the GET /compares dropdown" do
      get "/compares"
      expect(last_response.body).not_to include("Invisible Home")
    end

    it "is excluded from POST /compares results" do
      post "/compares", ids_selected: pending_home.id.to_s
      expect(last_response.body).not_to include("Invisible Home")
    end

    it "returns 404 from GET /details/:id" do
      get "/details/#{pending_home.id}"
      expect(last_response.status).to eq(404)
    end
  end

  describe "GET /services/:id" do
    let!(:owner) { create_user(email: "owner@example.com") }
    let!(:pending_home) { create_aged_care(name: "My Pending Home", status: "pending", user: owner) }

    it "shows the owner their own pending home" do
      log_in(owner)
      get "/services/#{pending_home.id}"
      expect(last_response.status).to eq(200)
    end

    it "gives 404 to another logged-in user" do
      log_in(create_user(email: "other@example.com"))
      get "/services/#{pending_home.id}"
      expect(last_response.status).to eq(404)
    end
  end

  describe "POST /services" do
    it "marks a new home as pending" do
      user = create_user
      log_in(user)
      post "/services", name: "New Home", location: "North Melbourne", cost: "1000.00"
      expect(last_response.status).to eq(302)
      expect(AgedCare.last.status).to eq("pending")
    end
  end

  # --- Admin API ----------------------------------------------------------

  describe "GET /api/v1/admin/homes" do
    it "returns 401 for a visitor" do
      get "/api/v1/admin/homes"
      expect(last_response.status).to eq(401)
      expect(json_body.dig("error", "code")).to eq("not_logged_in")
    end

    it "returns 403 for a general account" do
      log_in(create_user)
      get "/api/v1/admin/homes"
      expect(last_response.status).to eq(403)
      expect(json_body.dig("error", "code")).to eq("not_allowed")
    end

    it "returns 403 for a home account" do
      log_in(create_user(account_type: "home"))
      get "/api/v1/admin/homes"
      expect(last_response.status).to eq(403)
    end

    context "when logged in as admin" do
      let!(:admin) { create_user(email: "admin@example.com", account_type: "admin") }
      let!(:owner) { create_user(email: "owner@example.com") }

      before { log_in(admin) }

      it "lists pending homes oldest-first with HomeListing fields" do
        first = create_aged_care(name: "First", status: "pending", user: owner)
        create_aged_care(name: "Second", status: "pending", user: owner)
        first.update_column(:created_at, Time.now - 3600)

        get "/api/v1/admin/homes"
        expect(last_response.status).to eq(200)
        homes = json_body["homes"]
        expect(homes.map { |h| h["name"] }).to eq(%w[First Second])
        expect(homes.first["status"]).to eq("pending")
        expect(homes.first["contact_email"]).to eq("owner@example.com")
        expect(homes.first["submitted_at"]).to be_a(String)
        expect(homes.first["id"]).to be_a(Integer)
      end

      it "does not include approved or rejected homes" do
        create_aged_care(name: "Approved", status: "approved")
        create_aged_care(name: "Rejected", status: "rejected")
        create_aged_care(name: "Pending",  status: "pending")

        get "/api/v1/admin/homes"
        expect(json_body["homes"].map { |h| h["name"] }).to eq(["Pending"])
      end

      it "is never cached" do
        get "/api/v1/admin/homes"
        expect(last_response["cache-control"]).to include("no-store")
      end
    end
  end

  describe "PATCH /api/v1/admin/homes/:id" do
    let!(:home) { create_aged_care(name: "Pending Home", status: "pending") }

    it "returns 401 for a visitor and does not change the status" do
      api_patch("/api/v1/admin/homes/#{home.id}", status: "approved")
      expect(last_response.status).to eq(401)
      expect(json_body.dig("error", "code")).to eq("not_logged_in")
      expect(home.reload.status).to eq("pending")
    end

    it "returns 403 for a general account and does not change the status" do
      log_in(create_user)
      api_patch("/api/v1/admin/homes/#{home.id}", status: "approved")
      expect(last_response.status).to eq(403)
      expect(home.reload.status).to eq("pending")
    end

    context "when logged in as admin" do
      let!(:admin) { create_user(email: "admin@example.com", account_type: "admin") }

      before { log_in(admin) }

      it "approves a pending home, which then appears in the facilities search" do
        api_patch("/api/v1/admin/homes/#{home.id}", status: "approved")
        expect(last_response.status).to eq(200)
        expect(json_body["status"]).to eq("approved")

        get "/api/v1/facilities?suburb=North+Melbourne"
        expect(json_body["facilities"].map { |f| f["name"] }).to include("Pending Home")
      end

      it "rejects an approved home, which then disappears from search" do
        approved = create_aged_care(name: "Approved Home", status: "approved")
        api_patch("/api/v1/admin/homes/#{approved.id}", status: "rejected")
        expect(last_response.status).to eq(200)
        expect(json_body["status"]).to eq("rejected")

        get "/api/v1/facilities?suburb=North+Melbourne"
        expect(json_body["facilities"].map { |f| f["name"] }).not_to include("Approved Home")
      end

      it "returns 422 with validation_failed for an unknown status and does not change the home" do
        api_patch("/api/v1/admin/homes/#{home.id}", status: "unknown")
        expect(last_response.status).to eq(422)
        expect(json_body.dig("error", "code")).to eq("validation_failed")
        expect(home.reload.status).to eq("pending")
      end

      it "returns 404 for an unknown home" do
        api_patch("/api/v1/admin/homes/999999", status: "approved")
        expect(last_response.status).to eq(404)
      end

      it "returns 400 for an invalid JSON body" do
        send_json(:patch, "/api/v1/admin/homes/#{home.id}", "not json")
        expect(last_response.status).to eq(400)
      end
    end
  end
end
