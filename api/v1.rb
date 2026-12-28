require "sinatra/base"
require "sinatra/activerecord"
require "json"
require_relative "../config/session_settings"
require_relative "../helpers/auth_helpers"
require_relative "../helpers/api_helpers"
require_relative "../serializers/facility_serializer"
require_relative "../routes/api/accounts"
require_relative "../routes/api/admin"
require_relative "../routes/api/reviews"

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
    register Api::Reviews

    get "/facilities" do
      suburb = params[:suburb].to_s.strip
      render_error("missing_parameter", "suburb is required", status: 400) if suburb.empty?

      facilities = AgedCare.approved
                           .includes(:services)
                           .where("LOWER(location) = LOWER(?)", suburb)
                           .order(:name, :id)
      render_json(facilities: facilities.map { |f| FacilitySerializer.call(f) })
    end

    get "/facilities/:id", mustermann_opts: { capture: { id: /\d+/ } } do
      facility = AgedCare.approved.includes(:services).find_by(id: params[:id])
      render_error("not_found", "Not found", status: 404) unless facility
      render_json(FacilitySerializer.call(facility))
    end

    get "/suburbs" do
      q = params[:q].to_s.strip
      render_json(suburbs: []) if q.empty?

      suburbs = AgedCare.approved
                        .select('MIN(location COLLATE "C") AS location')
                        .group("LOWER(location)")
                        .where("location ILIKE ?", "%#{AgedCare.sanitize_sql_like(q)}%")
                        .order(Arel.sql('LOWER(location) COLLATE "C"'))
                        .limit(6)
                        .map(&:location)
      render_json(suburbs: suburbs)
    end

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
