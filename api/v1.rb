require "sinatra/base"
require "json"
require_relative "../config/session_settings"
require_relative "../helpers/auth_helpers"
require_relative "../serializers/facility_serializer"

module Api
  class V1 < Sinatra::Base
    register SessionSettings
    helpers AuthHelpers

    set :show_exceptions, false
    set :raise_errors, false

    before do
      content_type :json
    end

    helpers do
      def render_json(body, status = 200)
        halt status, body.to_json
      end

      def render_error(code, message, status:)
        halt status, { error: { code: code, message: message } }.to_json
      end
    end

    get "/facilities" do
      suburb = params[:suburb].to_s.strip
      render_error("missing_parameter", "suburb is required", status: 400) if suburb.empty?

      facilities = AgedCare.includes(:services)
                           .where("LOWER(location) = LOWER(?)", suburb)
                           .order(:name, :id)
      render_json(facilities: facilities.map { |f| FacilitySerializer.call(f) })
    end

    get "/facilities/:id", mustermann_opts: { capture: { id: /\d+/ } } do
      facility = AgedCare.includes(:services).find_by(id: params[:id])
      render_error("not_found", "Not found", status: 404) unless facility
      render_json(FacilitySerializer.call(facility))
    end

    get "/suburbs" do
      q = params[:q].to_s.strip
      render_json(suburbs: []) if q.empty?

      suburbs = AgedCare.select('MIN(location COLLATE "C") AS location')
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
