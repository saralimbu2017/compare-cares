module Routes
  module Listings
    def self.registered(app)
      app.get '/listings' do
        @agecares = []
        erb :listings, layout: :layout_listings
      end

      app.post '/listings' do
        @location = params['location'].to_s.strip
        @agecares = AgedCare.approved.where('LOWER(location) = LOWER(?)', @location)
        erb :listings, layout: :layout_listings
      end
    end
  end
end
