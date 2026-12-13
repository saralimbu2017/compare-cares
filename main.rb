require 'dotenv/load'
require 'sinatra'
require_relative 'db_config'
require_relative 'models/aged_care'
require_relative 'models/aged_care_service'
require_relative 'models/service'
require_relative 'models/user'
require_relative 'routes/listings'
require_relative 'routes/details'
require_relative 'routes/compare'
require_relative 'routes/compare_graph'
require_relative 'routes/auth'
require_relative 'routes/services'
require 'httparty'

enable :sessions

helpers do
	def current_user
		User.find_by(id: session[:user_id])
	end

	def logged_in?
		!current_user.nil?
	end
end

after do
	ActiveRecord::Base.connection.close
end

get '/' do
	erb :index, layout: :layout
end

get '/agedcares' do
	erb :agedcares
end

get '/about' do
	erb :about
end

get '/contact' do
	erb :contact
end
