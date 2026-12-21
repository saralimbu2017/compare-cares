module Routes
  module Compare
    def self.registered(app)
      app.get '/compare' do
        @aged_cares = AgedCare.all
        erb :compare, layout: :layout_compare
      end

      app.post '/compare' do
        @ids_selected = params["ids_selected"].split(',')
        @aged_cares = AgedCare.includes(:services).where(id: @ids_selected)
        erb :compare, layout: :layout_compare
      end
    end
  end
end
