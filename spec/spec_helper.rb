ENV["RACK_ENV"] = "test"

require "rack/test"
require "webmock/rspec"
require_relative "../main"

# The test database (compare_cares_test) is built by the migrations in
# db/migrate. Stop with a clear message if it is missing or out of date.
SETUP_HINT = <<~MSG.freeze
  The test database is missing or not migrated. Create it with:
    PowerShell: $env:RACK_ENV="test"; bundle exec rake db:create db:migrate; Remove-Item Env:RACK_ENV
    Bash:       RACK_ENV=test bundle exec rake db:create db:migrate
MSG

begin
  abort(SETUP_HINT) if ActiveRecord::Base.connection_pool.migration_context.needs_migration?
rescue ActiveRecord::NoDatabaseError
  abort(SETUP_HINT)
end

# The fixed list of services is reference data the tests rely on.
Service.ensure_defaults!

RACK_APP = Rack::Builder.parse_file(File.expand_path("../config.ru", __dir__))

module AppHelpers
  include Rack::Test::Methods

  def app
    RACK_APP
  end

  def create_user(email: "sara@example.com", password: "password123")
    User.create!(email: email, password: password)
  end

  def log_in(user, password: "password123")
    post "/session", user_email: user.email, user_password: password
  end

  def create_aged_care(name: "Lillies Aged Care", location: "North Melbourne", cost_cents: 10_000_000, services: [])
    AgedCare.create!(name: name, location: location, cost_cents: cost_cents,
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
