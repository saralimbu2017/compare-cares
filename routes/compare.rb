get '/compare' do
  #@ids_selected = params["ids_selected"].split(',')
  @aged_cares = AgedCare.all
  erb :compare, :layout => :layout_compare
end

post '/compare' do
  @ids_selected = params["ids_selected"].split(',')
  @aged_cares = AgedCare.includes(:services).where(id: @ids_selected)
  erb :compare, :layout => :layout_compare

end