require "sinatra/base"
require "json"
require_relative "../serializers/facility_serializer"

module Api
  class V1 < Sinatra::Base
    before do
      content_type :json
    end

    get "/facilities" do
      suburb = params[:suburb].to_s.strip
      facilities = if suburb.empty?
                     []
                   else
                     AgedCare.includes(:services)
                             .where("LOWER(location) = LOWER(?)", suburb)
                             .order(:name, :id)
                   end
      facilities.map { |f| FacilitySerializer.call(f) }.to_json
    end

    get "/facilities/:id", mustermann_opts: { capture: { id: /\d+/ } } do
      facility = AgedCare.includes(:services).find_by(id: params[:id])
      halt 404, { error: "Not found" }.to_json unless facility
      FacilitySerializer.call(facility).to_json
    end

    get "/suburbs" do
      name = params[:name].to_s.strip
      scope = AgedCare.select("MIN(location) AS location")
                      .group("LOWER(location) COLLATE \"C\"")
                      .order("LOWER(location) COLLATE \"C\"")
      scope = scope.where("location ILIKE ?", "%#{AgedCare.sanitize_sql_like(name)}%") unless name.empty?
      scope.map(&:location).to_json
    end
  end
end
