get '/services' do
	redirect '/login' unless logged_in?
	@services = Service.all
	erb :services, layout: :layout_services
end

post '/services' do
	redirect '/login' unless logged_in?

	agedcare = AgedCare.new(
		name: params[:name],
		location: params[:location],
		cost_cents: params[:cost].to_i,
		user_id: current_user.id
	)

	unless agedcare.save
		status 422
		@errors = agedcare.errors.full_messages
		@services = Service.all
		return erb :services, layout: :layout_services
	end

	rating = 0
	(params['service'] || {}).each do |name, _id|
		service = Service.find_by(name: name)
		next unless service
		AgedCareService.create!(aged_care: agedcare, service: service)
		rating += 1
	end

	agedcare.update!(rating: rating)
	redirect '/'
end

get '/services/:id' do
	redirect '/login' unless logged_in?
	begin
		@aged_care = AgedCare.includes(:services).find(params[:id])
	rescue ActiveRecord::RecordNotFound
		halt 404
	end
	erb :services_listing, layout: :layout_services
end
