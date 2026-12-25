module Routes
  module CompareGraph
    def self.registered(app)
      app.get '/compares' do
        @aged_cares = AgedCare.approved
        erb :compare_graph, layout: :layout_compare_graph
      end

      app.post '/compares' do
        @ids_selected = params["ids_selected"].split(',')
        @aged_cares = AgedCare.approved.includes(:services).where(id: @ids_selected)
        erb :compare_graph, layout: :layout_compare_graph
      end
    end
  end
end
