RSpec.describe "Services" do
  describe "Editing and deleting a facility" do
    let(:owner) { create_user(email: "owner@example.com") }
    let(:other) { create_user(email: "other@example.com") }
    let!(:facility) do
      AgedCare.create!(name: "Old Name", location: "North Melbourne",
                       cost_cents: 100_000, user_id: owner.id)
    end

    describe "GET /services/:id/edit" do
      it "redirects visitors to login" do
        get "/services/#{facility.id}/edit"
        expect(last_response.location).to end_with("/login")
      end

      it "returns 403 when the user is not the owner" do
        log_in(other)
        get "/services/#{facility.id}/edit"
        expect(last_response.status).to eq(403)
      end

      it "returns 404 for an unknown id" do
        log_in(owner)
        get "/services/9999/edit"
        expect(last_response.status).to eq(404)
      end

      it "renders the edit form pre-filled for the owner" do
        log_in(owner)
        get "/services/#{facility.id}/edit"
        expect(last_response.status).to eq(200)
        expect(last_response.body).to include("Old Name", "North Melbourne")
      end
    end

    describe "PATCH /services/:id" do
      it "redirects visitors to login" do
        patch "/services/#{facility.id}", name: "New Name", location: "South Melbourne", cost: "5000000"
        expect(last_response.location).to end_with("/login")
      end

      it "returns 403 when the user is not the owner" do
        log_in(other)
        patch "/services/#{facility.id}", name: "New Name", location: "South Melbourne", cost: "5000000"
        expect(last_response.status).to eq(403)
      end

      it "returns 404 for an unknown id" do
        log_in(owner)
        patch "/services/9999", name: "New Name", location: "South Melbourne", cost: "5000000"
        expect(last_response.status).to eq(404)
      end

      it "redirects to the listing after update" do
        log_in(owner)
        patch "/services/#{facility.id}",
              name: "New Name", location: "South Melbourne", cost: "5000000",
              service: { "Food" => "1" }

        expect(last_response).to be_redirect
      end

      it "persists all updated fields" do
        log_in(owner)
        patch "/services/#{facility.id}",
              name: "New Name", location: "South Melbourne", cost: "5000000",
              service: { "Food" => "1" }

        facility.reload
        expect(facility.name).to eq("New Name")
        expect(facility.location).to eq("South Melbourne")
        expect(facility.cost_cents).to eq(500_000_000)
        expect(facility.services.pluck(:name)).to eq(["Food"])
        expect(facility.rating).to eq(1)
      end

      it "returns 422 and re-renders the form when the name is blank" do
        log_in(owner)
        patch "/services/#{facility.id}", name: "", location: "South Melbourne", cost: "5000000"
        expect(last_response.status).to eq(422)
        expect(last_response.body).to match(/Name can.{1,6}t be blank/)
      end
    end

    describe "DELETE /services/:id" do
      it "redirects visitors to login" do
        delete "/services/#{facility.id}"
        expect(last_response.location).to end_with("/login")
        expect(AgedCare.exists?(facility.id)).to be true
      end

      it "returns 403 when the user is not the owner" do
        log_in(other)
        delete "/services/#{facility.id}"
        expect(last_response.status).to eq(403)
        expect(AgedCare.exists?(facility.id)).to be true
      end

      it "returns 404 for an unknown id" do
        log_in(owner)
        delete "/services/9999"
        expect(last_response.status).to eq(404)
      end

      it "deletes the facility and redirects to /" do
        log_in(owner)
        delete "/services/#{facility.id}"
        expect(last_response).to be_redirect
        expect(last_response.location).to end_with("/")
        expect(AgedCare.exists?(facility.id)).to be false
      end
    end
  end

  describe "Adding an aged care facility" do
    let(:user) { create_user }

    it "redirects visitors to the login page" do
      get "/services"
      expect(last_response.location).to end_with("/login")
    end

    context "when logged in" do
      before { log_in(user) }

      it "saves the facility with its services, owner, rating and cost" do
        post "/services",
             name: "Roses Resthome",
             location: "North Melbourne",
             cost: "212500",
             service: { "Food" => "1", "Gym" => "4", "Outings" => "8" }

        expect(last_response).to be_redirect

        aged_care = AgedCare.last
        expect(aged_care.name).to eq("Roses Resthome")
        expect(aged_care.user).to eq(user)
        expect(aged_care.services.pluck(:name)).to contain_exactly("Food", "Gym", "Outings")
        expect(aged_care.rating).to eq(3)
        expect(aged_care.cost_cents).to eq(21_250_000)
      end

      it "accepts a facility with no services ticked" do
        post "/services", name: "Basic Care", location: "South Melbourne", cost: "50000"

        expect(last_response).to be_redirect
        expect(AgedCare.last.rating).to eq(0)
      end

      it "ignores service names that do not exist" do
        post "/services", name: "Basic Care", location: "South Melbourne", cost: "50000",
                          service: { "Food" => "1", "Helipad" => "99" }

        expect(AgedCare.last.services.pluck(:name)).to eq(["Food"])
      end

      it "shows errors and saves nothing when the name is missing" do
        post "/services", name: "", location: "North Melbourne"

        expect(last_response.status).to eq(422)
        expect(last_response.body).to match(/Name can.{1,6}t be blank/)
        expect(AgedCare.count).to eq(0)
      end

      it "cost is not corrupted when editing without changes" do
        post "/services", name: "Stable Care", location: "North Melbourne", cost: "1000.00"
        facility = AgedCare.last
        expect(facility.cost_cents).to eq(100_000)

        patch "/services/#{facility.id}",
              name: facility.name,
              location: facility.location,
              cost: format("%.2f", facility.cost_cents / 100.0)

        expect(AgedCare.find(facility.id).cost_cents).to eq(100_000)
      end
    end
  end
end
