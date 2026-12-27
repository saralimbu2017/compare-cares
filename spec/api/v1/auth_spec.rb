RSpec.describe "Login API" do
  describe "GET /api/v1/me" do
    it "gives a visitor a null user and a CSRF token, and is never cached" do
      get "/api/v1/me"

      expect(last_response.status).to eq(200)
      expect(json_body).to match("user" => nil, "csrf_token" => /\S/)
      expect(last_response["cache-control"]).to include("no-store")
    end

    it "knows someone who logged in on the old pages" do
      user = create_user
      log_in(user)
      get "/api/v1/me"

      expect(json_body["user"]).to eq("id" => user.id, "email" => user.email,
                                      "name" => nil, "account_type" => "general")
    end
  end

  describe "POST /api/v1/session" do
    let!(:user) { create_user(email: "sara@example.com") }

    it "logs in, and returns the user without the password digest" do
      api_post "/api/v1/session", email: " SARA@example.com ", password: "password123",
                                  account_type: "general"

      expect(last_response.status).to eq(200)
      expect(json_body["user"]).to eq("id" => user.id, "email" => "sara@example.com",
                                      "name" => nil, "account_type" => "general")
    end

    it "also logs in to the old pages" do
      api_post "/api/v1/session", email: user.email, password: "password123",
                                  account_type: "general"
      get "/services"

      expect(last_response.status).to eq(200)
    end

    it "gives the same 401 for a wrong password and an unknown email" do
      errors = ["sara@example.com", "nobody@example.com"].map do |email|
        api_post "/api/v1/session", email: email, password: "wrong-password"
        expect(last_response.status).to eq(401)
        json_body["error"]
      end

      expect(errors.uniq).to eq([{ "code" => "invalid_credentials", "message" => "Invalid email or password" }])
    end

    it "returns 400 when the body isn't a JSON object" do
      ["", "not json", "[1]"].each do |body|
        send_json(:post, "/api/v1/session", body)
        expect(last_response.status).to eq(400), "expected 400 for #{body.inspect}"
        expect(json_body.dig("error", "code")).to eq("invalid_json")
      end
    end

    it "returns 422 with validation_failed for an email containing a NUL character" do
      api_post "/api/v1/session", email: "sara#{0.chr}@example.com", password: "password123",
                                  account_type: "general"
      expect(last_response.status).to eq(422)
      expect(json_body.dig("error", "code")).to eq("validation_failed")
    end

    it "replaces the CSRF token, so one from before login stops working" do
      old_token = fetch_csrf_token
      api_post "/api/v1/session", email: user.email, password: "password123",
                                  account_type: "general"
      new_token = json_body["csrf_token"]

      delete "/api/v1/session", {}, "HTTP_X_CSRF_TOKEN" => new_token
      expect(last_response.status).to eq(204)

      api_post "/api/v1/session", email: user.email, password: "password123",
                                  account_type: "general"
      delete "/api/v1/session", {}, "HTTP_X_CSRF_TOKEN" => old_token
      expect(last_response.status).to eq(403)
    end
  end

  describe "DELETE /api/v1/session" do
    it "logs out with an empty 204" do
      log_in(create_user)
      delete "/api/v1/session", {}, "HTTP_X_CSRF_TOKEN" => fetch_csrf_token

      expect(last_response.status).to eq(204)
      expect(last_response.body).to be_empty

      get "/api/v1/me"
      expect(json_body["user"]).to be_nil
    end
  end

  describe "POST /api/v1/users" do
    it "creates the account and logs in" do
      api_post "/api/v1/users", account_type: "general", name: "New User",
                                email: "new@example.com", password: "password123"
      expect(last_response.status).to eq(201)

      get "/api/v1/me"
      expect(json_body["user"]).to eq("id" => User.last.id, "email" => "new@example.com",
                                      "name" => "New User", "account_type" => "general")
    end

    it "returns 422 with a readable message when the details are invalid" do
      api_post "/api/v1/users", account_type: "general", name: "New User",
                                email: "bad-email", password: "short"

      expect(last_response.status).to eq(422)
      expect(json_body["error"]).to include("code" => "validation_failed", "message" => include("Email is invalid"))
      expect(User.count).to eq(0)
    end
  end

  describe "CSRF protection" do
    it "returns a JSON 403 and changes nothing when the token is missing or wrong" do
      details = JSON.generate(account_type: "general", name: "New User",
                              email: "new@example.com", password: "password123")

      [nil, "forged"].each do |token|
        send_json(:post, "/api/v1/users", details, token: token)
        expect(last_response.status).to eq(403)
        expect(json_body.dig("error", "code")).to eq("invalid_csrf_token")
      end
      expect(User.count).to eq(0)
    end
  end
end
