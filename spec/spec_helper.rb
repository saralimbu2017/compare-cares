ENV["RACK_ENV"] = "test"

require "rack/test"
require "webmock/rspec"
require "bcrypt"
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

  def create_user(email: "sara@example.com", password: "password123", **attrs)
    User.create!(email: email, password_digest: BCrypt::Password.create(password), **attrs)
  end

  def log_in(user, password: "password123")
    get "/api/v1/me"
    csrf = JSON.parse(last_response.body).fetch("csrf_token")
    post "/api/v1/session",
         JSON.generate({ email: user.email, password: password, account_type: user.account_type }),
         "CONTENT_TYPE" => "application/json",
         "HTTP_X_CSRF_TOKEN" => csrf
  end

  def create_aged_care(name: "Lillies Aged Care", location: "North Melbourne", cost_cents: 10_000_000,
                       services: [], **attrs)
    attrs = { status: "approved" }.merge(attrs)
    AgedCare.create!(name: name, location: location, cost_cents: cost_cents,
                     rating: services.size, services: services, **attrs)
  end
end

# For specs in spec/api, which send and receive JSON.
module JsonRequestHelpers
  def json_body
    JSON.parse(last_response.body)
  end

  def fetch_csrf_token
    get "/api/v1/me"
    json_body.fetch("csrf_token")
  end

  # Sends JSON with a valid CSRF token, as the React app does.
  def api_post(path, details)
    send_json(:post, path, JSON.generate(details))
  end

  def api_patch(path, details)
    send_json(:patch, path, JSON.generate(details))
  end

  def send_json(verb, path, body, token: fetch_csrf_token)
    headers = { "CONTENT_TYPE" => "application/json" }
    headers["HTTP_X_CSRF_TOKEN"] = token if token
    public_send(verb, path, body, headers)
  end
end

RSpec.configure do |config|
  config.include AppHelpers
  config.include JsonRequestHelpers, file_path: %r{spec/api}
  config.example_status_persistence_file_path = ".rspec_status"
  config.disable_monkey_patching!
  config.order = :random

  # Each test starts with empty tables (services are kept).
  config.before do
    ActiveRecord::Base.connection.execute(
      "TRUNCATE aged_care_services, aged_cares, reviews, users RESTART IDENTITY CASCADE"
    )
  end

  # No real HTTP calls from tests; Google Maps is stubbed where needed.
  WebMock.disable_net_connect!
end
