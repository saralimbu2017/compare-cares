require_relative "../../serializers/facility_serializer"

module Api
  # Search and details. Only approved homes are ever returned.
  module Facilities
    def self.registered(app)
      app.get "/facilities" do
        suburb = params[:suburb].to_s.strip
        render_error("missing_parameter", "suburb is required", status: 400) if suburb.empty?

        facilities = AgedCare.approved
                             .includes(:services)
                             .where("LOWER(location) = LOWER(?)", suburb)
                             .order(:name, :id)
        render_json(facilities: facilities.map { |f| FacilitySerializer.call(f) })
      end

      app.get "/facilities/:id", mustermann_opts: { capture: { id: /\d+/ } } do
        facility = AgedCare.approved.includes(:services).find_by(id: params[:id])
        render_error("not_found", "Not found", status: 404) unless facility
        render_json(FacilitySerializer.call(facility))
      end
    end
  end
end
