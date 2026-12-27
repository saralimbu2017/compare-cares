require "spec_helper"

RSpec.describe "Account types" do
  describe "POST /api/v1/users - general account" do
    it "creates the account and logs in" do
      api_post "/api/v1/users", account_type: "general", name: "Ann",
                                email: "ann@example.com", password: "password123"
      expect(last_response.status).to eq(201)
      user = json_body["user"]
      expect(user["email"]).to eq("ann@example.com")
      expect(user["name"]).to eq("Ann")
      expect(user["account_type"]).to eq("general")

      get "/api/v1/me"
      expect(json_body["user"]["email"]).to eq("ann@example.com")
    end

    it "requires a name" do
      api_post "/api/v1/users", account_type: "general", email: "ann@example.com",
                                password: "password123"
      expect(last_response.status).to eq(422)
      expect(json_body.dig("error", "code")).to eq("validation_failed")
      expect(json_body.dig("error", "message")).to include("Name")
      expect(User.count).to eq(0)
    end

    it "gives 422 for an email over 200 characters" do
      api_post "/api/v1/users", account_type: "general", name: "Ann",
                                email: "#{'a' * 189}@example.com", password: "password123"
      expect(last_response.status).to eq(422)
      expect(User.count).to eq(0)
    end

    it "gives 422 for a duplicate email and saves nothing" do
      create_user(email: "ann@example.com")
      api_post "/api/v1/users", account_type: "general", name: "Ann",
                                email: "ann@example.com", password: "password123"
      expect(last_response.status).to eq(422)
      expect(json_body.dig("error", "message")).to include("Email has already been taken")
      expect(User.count).to eq(1)
    end

    it "ignores extra fields like status" do
      api_post "/api/v1/users", account_type: "general", name: "Ann",
                                email: "ann@example.com", password: "password123", status: "admin"
      expect(last_response.status).to eq(201)
      expect(User.last.account_type).to eq("general")
    end

    it "gives 422 when signing up as admin" do
      api_post "/api/v1/users", account_type: "admin", name: "Ann",
                                email: "ann@example.com", password: "password123"
      expect(last_response.status).to eq(422)
      expect(User.count).to eq(0)
    end

    it "gives 422 when account type is missing" do
      api_post "/api/v1/users", name: "Ann", email: "ann@example.com",
                                password: "password123"
      expect(last_response.status).to eq(422)
      expect(User.count).to eq(0)
    end

    it "returns 422 with validation_failed for a name containing a NUL character" do
      api_post "/api/v1/users", account_type: "general", name: "Ann#{0.chr}Smith",
                                email: "ann@example.com", password: "password123"
      expect(last_response.status).to eq(422)
      expect(json_body.dig("error", "code")).to eq("validation_failed")
      expect(User.count).to eq(0)
    end
  end

  describe "POST /api/v1/users - home account" do
    let(:home_attrs) do
      { name: "Sunrise", suburb: "North Melbourne", street_address: "1 Test St",
        cost_cents: 35_000_000, services: %w[Food Gym] }
    end

    it "creates the account and a pending home logged in as that user" do
      api_post "/api/v1/users", account_type: "home", email: "owner@example.com",
                                password: "password123", home: home_attrs
      expect(last_response.status).to eq(201)
      expect(User.count).to eq(1)
      expect(User.last.account_type).to eq("home")

      home = AgedCare.last
      expect(home.status).to eq("pending")
      expect(home.rating).to eq(2)
      expect(home.user).to eq(User.last)
    end

    it "shows the home in GET /my-homes but not in GET /facilities" do
      api_post "/api/v1/users", account_type: "home", email: "owner@example.com",
                                password: "password123", home: home_attrs

      get "/api/v1/my-homes"
      expect(last_response.status).to eq(200)
      expect(json_body["homes"].size).to eq(1)
      expect(json_body["homes"].first["status"]).to eq("pending")

      get "/api/v1/facilities?suburb=North+Melbourne"
      expect(json_body["facilities"]).to be_empty
    end

    it "saves nothing when home details are invalid" do
      api_post "/api/v1/users", account_type: "home", email: "owner@example.com",
                                password: "password123", home: home_attrs.merge(name: "")
      expect(last_response.status).to eq(422)
      expect(User.count).to eq(0)
      expect(AgedCare.count).to eq(0)
    end

    it "saves nothing when the email is already taken" do
      create_user(email: "owner@example.com")
      api_post "/api/v1/users", account_type: "home", email: "owner@example.com",
                                password: "password123", home: home_attrs
      expect(last_response.status).to eq(422)
      expect(json_body.dig("error", "message")).to include("Email has already been taken")
      expect(AgedCare.count).to eq(0)
    end

    it "reports problems from both the account and the home in one reply" do
      api_post "/api/v1/users", account_type: "home", email: "bad",
                                password: "short", home: home_attrs.merge(name: "")
      expect(last_response.status).to eq(422)
      message = json_body.dig("error", "message")
      expect(message).to include("Email")
      expect(message).to include("Password")
      expect(message).to include("Name")
    end

    it "requires street address" do
      api_post "/api/v1/users", account_type: "home", email: "owner@example.com",
                                password: "password123", home: home_attrs.except(:street_address)
      expect(last_response.status).to eq(422)
      expect(User.count).to eq(0)
    end

    it "ignores extra fields like status or rating" do
      api_post "/api/v1/users", account_type: "home", email: "owner@example.com",
                                password: "password123",
                                home: home_attrs.merge(status: "approved", rating: 99, user_id: 999)
      expect(last_response.status).to eq(201)
      expect(AgedCare.last.status).to eq("pending")
      expect(AgedCare.last.rating).to eq(2)
    end

    it "gives 422 when home is a string" do
      api_post "/api/v1/users", account_type: "home", email: "owner@example.com",
                                password: "password123", home: "not a hash"
      expect(last_response.status).to eq(422)
      expect(User.count).to eq(0)
    end

    it "gives 422 when home is missing" do
      api_post "/api/v1/users", account_type: "home", email: "owner@example.com",
                                password: "password123"
      expect(last_response.status).to eq(422)
      expect(User.count).to eq(0)
    end

    it "gives 422 when services is not an array" do
      api_post "/api/v1/users", account_type: "home", email: "owner@example.com",
                                password: "password123", home: home_attrs.merge(services: "Food, Gym")
      expect(last_response.status).to eq(422)
      expect(json_body.dig("error", "message")).to include("Services include one we don't know")
      expect(User.count).to eq(0)
    end

    it "gives 422 for an unknown service name" do
      api_post "/api/v1/users", account_type: "home", email: "owner@example.com",
                                password: "password123",
                                home: home_attrs.merge(services: %w[Food Unknowable])
      expect(last_response.status).to eq(422)
      expect(json_body.dig("error", "message")).to include("Services include one we don't know")
    end

    it "deduplicates repeated service names" do
      api_post "/api/v1/users", account_type: "home", email: "owner@example.com",
                                password: "password123",
                                home: home_attrs.merge(services: %w[Food Food Gym])
      expect(last_response.status).to eq(201)
      expect(AgedCare.last.services.count).to eq(2)
      expect(AgedCare.last.rating).to eq(2)
    end

    it "returns 422 with validation_failed for a home name containing a NUL character" do
      api_post "/api/v1/users", account_type: "home", email: "owner@example.com",
                                password: "password123",
                                home: home_attrs.merge(name: "Sunrise#{0.chr}Care")
      expect(last_response.status).to eq(422)
      expect(json_body.dig("error", "code")).to eq("validation_failed")
      expect(User.count).to eq(0)
    end
  end

  describe "GET /api/v1/my-homes" do
    it "gives 401 to a visitor" do
      get "/api/v1/my-homes"
      expect(last_response.status).to eq(401)
      expect(json_body.dig("error", "code")).to eq("not_logged_in")
    end

    it "shows only the logged-in user's own homes" do
      owner = create_user(email: "owner@example.com", account_type: "home")
      other = create_user(email: "other@example.com", account_type: "home")
      my_home = create_aged_care(name: "My Home", user: owner, status: "pending")
      create_aged_care(name: "Their Home", user: other)

      log_in(owner)
      get "/api/v1/my-homes"
      expect(last_response.status).to eq(200)
      expect(json_body["homes"].map { |h| h["id"] }).to eq([my_home.id])
    end

    it "shows homes newest first" do
      owner = create_user(account_type: "home")
      older = create_aged_care(name: "Older", user: owner)
      create_aged_care(name: "Newer", user: owner)
      older.update_column(:created_at, Time.now - 3600)

      log_in(owner)
      get "/api/v1/my-homes"
      expect(json_body["homes"].map { |h| h["name"] }).to eq(%w[Newer Older])
    end

    it "is never cached" do
      log_in(create_user)
      get "/api/v1/my-homes"
      expect(last_response["cache-control"]).to include("no-store")
    end
  end

  describe "POST /api/v1/session - account type check" do
    it "gives 422 for the wrong account type with the right password, and does not log in" do
      create_user(email: "owner@example.com", account_type: "home")
      api_post "/api/v1/session", email: "owner@example.com", password: "password123",
                                  account_type: "general"

      expect(last_response.status).to eq(422)
      expect(json_body.dig("error", "code")).to eq("wrong_account_type")

      get "/api/v1/me"
      expect(json_body["user"]).to be_nil
    end

    it "gives 401 for the wrong account type with the wrong password" do
      create_user(email: "owner@example.com", account_type: "home")
      api_post "/api/v1/session", email: "owner@example.com", password: "wrong",
                                  account_type: "general"

      expect(last_response.status).to eq(401)
      expect(json_body.dig("error", "code")).to eq("invalid_credentials")
    end

    it "lets an admin log in with either account type" do
      create_user(email: "admin@example.com", account_type: "admin")

      %w[general home].each do |type|
        api_post "/api/v1/session", email: "admin@example.com", password: "password123",
                                    account_type: type
        expect(last_response.status).to eq(200), "expected 200 for account_type=#{type}"
      end
    end
  end

  describe "old pages" do
    it "can still sign up without name or account type" do
      post "/signup", user_email: "old@example.com", user_password: "password123"
      expect(last_response.status).to eq(302)
      expect(User.find_by(email: "old@example.com")).not_to be_nil
    end

    it "can still log in" do
      create_user(email: "old@example.com")
      post "/session", user_email: "old@example.com", user_password: "password123"
      expect(last_response.status).to eq(302)
    end
  end

  describe "admin home approval" do
    it "can still approve an older home that costs more than $100 million" do
      admin = create_user(email: "admin@example.com", account_type: "admin")
      home = create_aged_care(name: "Expensive Home", status: "pending")
      home.update_column(:cost_cents, 10_000_000_001) # simulate a row from before the limit
      log_in(admin)

      api_patch "/api/v1/admin/homes/#{home.id}", status: "approved"
      expect(last_response.status).to eq(200)
      expect(home.reload.status).to eq("approved")
    end
  end
end
