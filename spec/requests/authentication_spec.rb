RSpec.describe "Authentication" do
  describe "POST /signup" do
    it "creates an account, logs the user in and redirects to /services" do
      expect {
        post "/signup", user_email: "new@example.com", user_password: "password123"
      }.to change(User, :count).by(1)

      expect(last_response).to be_redirect
      expect(last_response.location).to end_with("/services")

      follow_redirect!
      expect(last_response.body).to include("new@example.com")
    end

    it "re-renders the form with errors when the input is invalid" do
      expect {
        post "/signup", user_email: "bad-email", user_password: "short"
      }.not_to change(User, :count)

      expect(last_response.status).to eq(422)
      expect(last_response.body).to include("Email is invalid")
    end

    it "does not allow two accounts with the same email" do
      create_user(email: "sara@example.com")
      post "/signup", user_email: "sara@example.com", user_password: "password123"

      expect(last_response.status).to eq(422)
      expect(last_response.body).to include("Email has already been taken")
    end
  end

  describe "POST /session" do
    let!(:user) { create_user }

    it "logs in with the correct password" do
      log_in(user)
      expect(last_response.location).to end_with("/services")
    end

    it "accepts the email in a different case" do
      post "/session", user_email: "SARA@example.com", user_password: "password123"
      expect(last_response).to be_redirect
    end

    it "rejects a wrong password with a generic message" do
      post "/session", user_email: user.email, user_password: "wrong-password"

      expect(last_response.status).to eq(401)
      expect(last_response.body).to include("Invalid email or password")
    end

    it "gives the same message for an unknown email" do
      post "/session", user_email: "nobody@example.com", user_password: "password123"

      expect(last_response.status).to eq(401)
      expect(last_response.body).to include("Invalid email or password")
    end
  end

  describe "DELETE /session" do
    it "logs the user out" do
      log_in(create_user)
      delete "/session"
      expect(last_response.location).to end_with("/login")

      get "/services"
      expect(last_response.location).to end_with("/login")
    end
  end
end
