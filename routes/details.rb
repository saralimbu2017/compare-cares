module Routes
  module Details
    def self.registered(app)
      app.get '/details/:id' do
        @aged_care = AgedCare.approved.find_by(id: params[:id])
        halt 404 unless @aged_care

        @services = @aged_care.services

        if ENV['GOOGLE_MAPS_API_KEY']
          begin
            result = HTTParty.get(
              'https://maps.googleapis.com/maps/api/geocode/json',
              query: { address: @aged_care.location, key: ENV['GOOGLE_MAPS_API_KEY'] }
            )
            position = result['results']&.first&.dig('geometry', 'location')
            @lat = position&.fetch('lat', nil)
            @lng = position&.fetch('lng', nil)
          rescue StandardError
            @lat = nil
            @lng = nil
          end
        end

        erb :details, layout: :layout_details
      end
    end
  end
end
