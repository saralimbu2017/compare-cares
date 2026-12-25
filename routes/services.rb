module Routes
  module Services
    def self.registered(app)
      app.get '/services' do
        redirect '/login' unless logged_in?
        @services = Service.all
        erb :services, layout: :layout_services
      end

      app.post '/services' do
        redirect '/login' unless logged_in?

        agedcare = AgedCare.new(
          name: params[:name],
          location: params[:location],
          cost_cents: dollars_to_cents(params[:cost]),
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

      app.get '/services/:id' do
        redirect '/login' unless logged_in?
        @aged_care = AgedCare.includes(:services).find_by(id: params[:id])
        halt 404 unless @aged_care
        halt 404 unless @aged_care.status == "approved" || @aged_care.user_id == current_user.id
        erb :services_listing, layout: :layout_services
      end

      app.get '/services/:id/edit' do
        redirect '/login' unless logged_in?
        begin
          @aged_care = AgedCare.includes(:services).find(params[:id])
        rescue ActiveRecord::RecordNotFound
          halt 404
        end
        halt 403 unless @aged_care.user_id == current_user.id
        @services = Service.all
        erb :services_edit, layout: :layout_services
      end

      app.patch '/services/:id' do
        redirect '/login' unless logged_in?
        begin
          @aged_care = AgedCare.includes(:services).find(params[:id])
        rescue ActiveRecord::RecordNotFound
          halt 404
        end
        halt 403 unless @aged_care.user_id == current_user.id

        unless @aged_care.update(name: params[:name], location: params[:location],
                                 cost_cents: dollars_to_cents(params[:cost]))
          status 422
          @errors = @aged_care.errors.full_messages
          @services = Service.all
          return erb :services_edit, layout: :layout_services
        end

        @aged_care.aged_care_services.destroy_all
        rating = 0
        (params['service'] || {}).each do |name, _id|
          service = Service.find_by(name: name)
          next unless service
          AgedCareService.create!(aged_care: @aged_care, service: service)
          rating += 1
        end
        @aged_care.update!(rating: rating)
        redirect "/services/#{@aged_care.id}"
      end

      app.delete '/services/:id' do
        redirect '/login' unless logged_in?
        begin
          @aged_care = AgedCare.find(params[:id])
        rescue ActiveRecord::RecordNotFound
          halt 404
        end
        halt 403 unless @aged_care.user_id == current_user.id
        @aged_care.destroy
        redirect '/'
      end
    end
  end
end
