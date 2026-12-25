module Routes
  module Compare
    def self.registered(app)
      app.get '/compare' do
        @aged_cares = AgedCare.approved
        erb :compare, layout: :layout_compare
      end

      app.post '/compare' do
        @ids_selected = params["ids_selected"].split(',')
        @aged_cares = AgedCare.approved.includes(:services).where(id: @ids_selected)
        erb :compare, layout: :layout_compare
      end
    end
  end
end
