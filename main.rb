require 'dotenv/load'
require 'sinatra'
# require 'pry'
# require 'sinatra/reloader'
# require 'bcrypt'
require_relative 'db_config'
require_relative 'models/aged_care'
require_relative 'models/aged_care_service'
require_relative 'models/service'
require_relative 'models/user'
require_relative 'routes/listings'
require_relative 'routes/details'
require_relative 'routes/compare'
require_relative 'routes/compare_graph'
require 'httparty'

enable :sessions

get '/agedcares' do
  erb :agedcares
end

get '/services' do
  redirect '/login' unless logged_in?
  @services = Service.all
  erb :services
end

post '/services' do
  redirect '/login' unless logged_in?

  agedcare = AgedCare.new(
    name: params[:name],
    location: params[:location],
    cost: params[:cost],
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
  @agedcares = AgedCare.find(params[:id])
  erb :services_listing
end

helpers do
  def current_user
    User.find_by(id:session[:user_id])
  end 

  def logged_in?
    if current_user
      return true
    else
      return false
    end
  end
end

after do
 ActiveRecord::Base.connection.close
end 

get '/' do
  erb :index, :layout => :layout
end

get '/signup' do
  erb :signup, :layout => :layout_listings
end

post '/signup' do
  user = User.new(email: params[:user_email], password: params[:user_password])
  if user.save
    session[:user_id] = user.id
    redirect '/services'
  else
    status 422
    @errors = user.errors.full_messages
    erb :signup, layout: :layout_listings
  end
end

get '/login' do
  erb :login, :layout => :layout_listings
end

post '/session' do
  user = User.find_by(email: params[:user_email].to_s.downcase.strip)
  if user && user.authenticate(params[:user_password])
    session[:user_id] = user.id
    redirect '/services'
  else
    status 401
    @errors = ['Invalid email or password']
    erb :login, layout: :layout_listings
  end
end

delete '/session' do
  session[:user_id] = nil
  redirect "/login"
end

get '/about' do
  erb :about
end

get '/contact' do
  erb :contact
end




