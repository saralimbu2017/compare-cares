require_relative "../../serializers/home_listing_serializer"

module Api
  module Admin
    ALLOWED_STATUSES = %w[approved rejected].freeze

    def self.registered(app)
      app.get "/admin/homes" do
        require_admin
        cache_control :no_store
        homes = AgedCare.where(status: "pending").includes(:user, :services).order(:created_at, :id)
        render_json(homes: homes.map { |h| HomeListingSerializer.call(h) })
      end

      app.patch "/admin/homes/:id", mustermann_opts: { capture: { id: /\d+/ } } do
        require_admin
        home = AgedCare.includes(:user, :services).find_by(id: params[:id])
        render_error("not_found", "Not found", status: 404) unless home
        details = json_params
        new_status = details["status"].to_s
        unless ALLOWED_STATUSES.include?(new_status)
          render_error("validation_failed", "status must be approved or rejected", status: 422)
        end
        home.update!(status: new_status)
        render_json(HomeListingSerializer.call(home))
      end
    end
  end
end
