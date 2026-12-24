RSpec.describe "Session security" do
  # What the app has stored about this visitor.
  def session_data
    last_request.env["rack.session"].to_hash
  end

  # Visits a page with something extra already in the session.
  def visit_with_leftover_data
    get "/login", {}, "rack.session" => { "leftover" => "from earlier" }
  end

  it "keeps the login cookie away from JavaScript and other sites' forms" do
    get "/login"

    cookie = last_response["set-cookie"].to_s.downcase
    expect(cookie).to include("rack.session=", "httponly", "samesite=lax")
  end

  it "starts with an empty session at login" do
    user = create_user
    visit_with_leftover_data
    log_in(user)

    expect(session_data).to include("user_id" => user.id)
    expect(session_data).not_to include("leftover")
  end

  it "starts with an empty session at sign-up" do
    visit_with_leftover_data
    post "/signup", user_email: "new@example.com", user_password: "password123"

    expect(session_data).to include("user_id" => User.last.id)
    expect(session_data).not_to include("leftover")
  end

  it "forgets everything at logout" do
    log_in(create_user)
    visit_with_leftover_data
    expect(session_data).to include("user_id", "leftover")

    delete "/session"

    expect(session_data).not_to include("user_id", "leftover")
  end

  it "uses the same settings for the old pages and the API" do
    expect(Api::V1.session_secret).to eq(CompareCares.session_secret)
    expect(Api::V1.sessions).to eq(CompareCares.sessions)
  end

  describe "in production" do
    let(:production_app) { Class.new(Sinatra::Base) { set :environment, :production } }

    it "sends the login cookie over HTTPS only" do
      stub_const("ENV", ENV.to_h.merge("SESSION_SECRET" => "a" * 64))
      production_app.register(SessionSettings)

      expect(production_app.sessions).to include(secure: true)
    end

    it "refuses to start without a session secret" do
      stub_const("ENV", ENV.to_h.merge("SESSION_SECRET" => " "))

      expect { production_app.register(SessionSettings) }.to raise_error(/SESSION_SECRET/)
    end
  end
end
