RSpec.describe "Session security" do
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
