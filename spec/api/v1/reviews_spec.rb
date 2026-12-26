require "spec_helper"

RSpec.describe "reviews" do
  def log_in_as(user, password: "password123")
    type = user.account_type == "admin" ? "general" : user.account_type
    api_post("/api/v1/session", email: user.email, password: password, account_type: type)
  end

  describe "GET /api/v1/facilities/:id/reviews" do
    it "returns 404 for a home that does not exist" do
      get "/api/v1/facilities/999/reviews"
      expect(last_response.status).to eq(404)
    end

    it "returns 404 for a pending home" do
      pending_home = create_aged_care(status: "pending")
      get "/api/v1/facilities/#{pending_home.id}/reviews"
      expect(last_response.status).to eq(404)
    end

    it "returns an empty list when there are no reviews" do
      home = create_aged_care
      get "/api/v1/facilities/#{home.id}/reviews"
      expect(last_response.status).to eq(200)
      expect(json_body["reviews"]).to eq([])
    end

    it "returns reviews newest first" do
      home  = create_aged_care
      user1 = create_user(email: "user1@example.com", name: "One")
      user2 = create_user(email: "user2@example.com", name: "Two")
      older = Review.create!(aged_care: home, user: user1, body: "Older review")
      newer = Review.create!(aged_care: home, user: user2, body: "Newer review")
      older.update_column(:created_at, newer.created_at - 3600)

      get "/api/v1/facilities/#{home.id}/reviews"
      expect(json_body["reviews"].map { |r| r["body"] }).to eq(["Newer review", "Older review"])
    end

    it "shows 'Compare Cares user' for a reviewer with no name" do
      home    = create_aged_care
      nameless = create_user(email: "anon@example.com")
      Review.create!(aged_care: home, user: nameless, body: "Great place")

      get "/api/v1/facilities/#{home.id}/reviews"
      expect(json_body["reviews"][0]["author_name"]).to eq("Compare Cares user")
    end

    it "includes exactly id, author_name, body, created_at — no email or user_id" do
      home     = create_aged_care
      reviewer = create_user(name: "Sara")
      Review.create!(aged_care: home, user: reviewer, body: "Great place")

      get "/api/v1/facilities/#{home.id}/reviews"
      expect(json_body["reviews"][0].keys).to match_array(%w[id author_name body created_at])
    end
  end

  describe "POST /api/v1/facilities/:id/reviews" do
    let(:home)     { create_aged_care }
    let(:reviewer) { create_user(name: "Sara") }

    it "returns 401 when not logged in" do
      api_post("/api/v1/facilities/#{home.id}/reviews", { body: "Great place" })
      expect(last_response.status).to eq(401)
    end

    it "returns 403 for a home account" do
      home_user = create_user(email: "home@example.com", account_type: "home")
      log_in_as(home_user)
      api_post("/api/v1/facilities/#{home.id}/reviews", { body: "Great place" })
      expect(last_response.status).to eq(403)
    end

    it "returns 403 for an admin account" do
      admin = create_user(email: "admin@example.com", account_type: "admin")
      log_in_as(admin)
      api_post("/api/v1/facilities/#{home.id}/reviews", { body: "Great place" })
      expect(last_response.status).to eq(403)
    end

    it "returns 404 for a home that does not exist" do
      log_in_as(reviewer)
      api_post("/api/v1/facilities/999/reviews", { body: "Great place" })
      expect(last_response.status).to eq(404)
    end

    it "returns 404 for a pending home" do
      pending_home = create_aged_care(status: "pending")
      log_in_as(reviewer)
      api_post("/api/v1/facilities/#{pending_home.id}/reviews", { body: "Great place" })
      expect(last_response.status).to eq(404)
    end

    it "returns 403 when the reviewer owns the home" do
      owner      = create_user(email: "owner@example.com", name: "Owner")
      owned_home = create_aged_care(user: owner)
      log_in_as(owner)
      api_post("/api/v1/facilities/#{owned_home.id}/reviews", { body: "My own home" })
      expect(last_response.status).to eq(403)
    end

    it "returns 400 for invalid JSON" do
      log_in_as(reviewer)
      token = fetch_csrf_token
      headers = { "CONTENT_TYPE" => "application/json", "HTTP_X_CSRF_TOKEN" => token }
      post "/api/v1/facilities/#{home.id}/reviews", "not json", headers
      expect(last_response.status).to eq(400)
    end

    it "returns 422 with already_reviewed when the user has already reviewed the home" do
      Review.create!(aged_care: home, user: reviewer, body: "First review")
      log_in_as(reviewer)
      api_post("/api/v1/facilities/#{home.id}/reviews", { body: "Second review" })
      expect(last_response.status).to eq(422)
      expect(json_body.dig("error", "code")).to eq("already_reviewed")
    end

    it "returns 422 with validation_failed for a blank body" do
      log_in_as(reviewer)
      api_post("/api/v1/facilities/#{home.id}/reviews", { body: "" })
      expect(last_response.status).to eq(422)
      expect(json_body.dig("error", "code")).to eq("validation_failed")
      expect(json_body.dig("error", "message")).to include("Review")
    end

    it "returns 422 for a whitespace-only body" do
      log_in_as(reviewer)
      api_post("/api/v1/facilities/#{home.id}/reviews", { body: "   " })
      expect(last_response.status).to eq(422)
      expect(json_body.dig("error", "code")).to eq("validation_failed")
    end

    it "returns 422 for a body longer than 1000 characters" do
      log_in_as(reviewer)
      api_post("/api/v1/facilities/#{home.id}/reviews", { body: "a" * 1001 })
      expect(last_response.status).to eq(422)
      expect(json_body.dig("error", "code")).to eq("validation_failed")
    end

    it "accepts a body of exactly 1000 characters" do
      log_in_as(reviewer)
      api_post("/api/v1/facilities/#{home.id}/reviews", { body: "a" * 1000 })
      expect(last_response.status).to eq(201)
    end

    it "creates the review and returns 201 with the serialized review" do
      log_in_as(reviewer)
      api_post("/api/v1/facilities/#{home.id}/reviews", { body: "Great place" })
      expect(last_response.status).to eq(201)
      expect(json_body["id"]).to be_a(Integer)
      expect(json_body["body"]).to eq("Great place")
      expect(json_body["author_name"]).to eq("Sara")
      expect(json_body["created_at"]).to be_a(String)
    end

    it "uses 'Compare Cares user' for a reviewer with no name" do
      nameless = create_user(email: "anon@example.com")
      log_in_as(nameless)
      api_post("/api/v1/facilities/#{home.id}/reviews", { body: "Great place" })
      expect(last_response.status).to eq(201)
      expect(json_body["author_name"]).to eq("Compare Cares user")
    end

    it "lets two different users review the same home" do
      user1 = create_user(email: "user1@example.com")
      user2 = create_user(email: "user2@example.com")
      Review.create!(aged_care: home, user: user1, body: "Review one")

      log_in_as(user2)
      api_post("/api/v1/facilities/#{home.id}/reviews", { body: "Review two" })
      expect(last_response.status).to eq(201)
    end

    it "is removed when the home is deleted" do
      Review.create!(aged_care: home, user: reviewer, body: "Great place")
      AgedCare.where(id: home.id).delete_all
      expect(Review.count).to eq(0)
    end

    it "returns 403 when the CSRF token is missing" do
      log_in_as(reviewer)
      send_json(:post, "/api/v1/facilities/#{home.id}/reviews",
                JSON.generate({ body: "Great place" }), token: nil)
      expect(last_response.status).to eq(403)
    end
  end
end
