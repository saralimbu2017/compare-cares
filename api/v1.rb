require "sinatra/base"
require "sinatra/activerecord"
require "json"
require_relative "../config/session_settings"
require_relative "../helpers/auth_helpers"
require_relative "../helpers/api_helpers"
require_relative "../routes/api/accounts"
require_relative "../routes/api/admin"
require_relative "../routes/api/facilities"
require_relative "../routes/api/reviews"
require_relative "../routes/api/suburbs"

module Api
  class V1 < Sinatra::Base
    register Sinatra::ActiveRecordExtension
    register SessionSettings
    helpers AuthHelpers, ApiHelpers

    set :show_exceptions, false
    set :raise_errors, false

    # The React dev server forwards requests here with its own Origin header.
    # Without this, Sinatra would drop the session on every POST from it.
    set :protection, permitted_origins: ["http://localhost:5173"] if development?

    # :report only marks a request that has a bad token. The before block below
    # is what rejects it, so the reply can be JSON. Don't remove either one.
    use Rack::Protection::AuthenticityToken, reaction: :report

    before do
      content_type :json
      next unless env["protection.failed"]

      render_error("invalid_csrf_token", "Missing or invalid CSRF token", status: 403)
    end

    register Api::Accounts
    register Api::Admin
    register Api::Facilities
    register Api::Reviews
    register Api::Suburbs

    not_found do
      content_type :json
      { error: { code: "not_found", message: "Not found" } }.to_json
    end

    error do
      content_type :json
      { error: { code: "server_error", message: "Something went wrong" } }.to_json
    end
  end
end
