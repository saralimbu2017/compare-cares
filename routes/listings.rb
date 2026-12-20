get '/listings' do
	 @agecares = []
	 erb :listings, layout: :layout_listings
end

post '/listings' do
	 @location = params['location'].to_s.strip
	 @agecares = AgedCare.where('LOWER(location) = LOWER(?)', @location)
	 erb :listings, layout: :layout_listings
end
