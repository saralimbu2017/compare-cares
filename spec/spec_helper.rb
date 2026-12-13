ENV["RACK_ENV"] = "test"

require "rack/test"
require "webmock/rspec"
require_relative "../main"

# Rebuild the test database from schema.sql once per run. schema.sql also
# inserts the fixed list of services, which the tests rely on.
ActiveRecord::Base.connection.execute(File.read(File.expand_path("../schema.sql", __dir__)))

module AppHelpers
  include Rack::Test::Methods

  def app
    Sinatra::Application
  end

  def create_user(email: "sara@example.com", password: "password123")
    User.create!(email: email, password: password)
  end

  def log_in(user, password: "password123")
    post "/session", user_email: user.email, user_password: password
  end

  def create_aged_care(name: "Lillies Aged Care", location: "North Melbourne", cost: 100_000, services: [])
    AgedCare.create!(name: name, location: location, cost: cost,
                     rating: services.size, services: services)
  end
end

RSpec.configure do |config|
  config.include AppHelpers
  config.example_status_persistence_file_path = ".rspec_status"
  config.disable_monkey_patching!
  config.order = :random

  # Each test starts with empty tables (services are kept).
  config.before do
    ActiveRecord::Base.connection.execute(
      "TRUNCATE aged_care_services, aged_cares, users RESTART IDENTITY CASCADE"
    )
  end

  # No real HTTP calls from tests; Google Maps is stubbed where needed.
  WebMock.disable_net_connect!
end
