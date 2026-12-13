get '/compares' do
  @aged_cares = AgedCare.all
  erb :compare_graph, :layout => :layout_compare_graph
end

post '/compares' do
  @ids_selected = params["ids_selected"].split(',')
  @aged_cares = AgedCare.includes(:services).where(id: @ids_selected)
  erb :compare_graph, :layout => :layout_compare_graph

end
               