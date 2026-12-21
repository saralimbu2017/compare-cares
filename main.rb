require 'dotenv/load'
require 'sinatra'
require 'erubi'
# Connects to the database in config/database.yml for the current RACK_ENV,
# or to DATABASE_URL when it is set (production).
require 'sinatra/activerecord'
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
require_relative 'api/v1'
require 'httparty'
require_relative 'helpers/money_helper'

raise "SESSION_SECRET env var is not set" if production? && ENV["SESSION_SECRET"].to_s.strip.empty?

enable :sessions
set :session_secret, ENV.fetch("SESSION_SECRET", SecureRandom.hex(64))
use Rack::Protection::AuthenticityToken unless test?
set :method_override, true
set :erb, escape_html: true

helpers MoneyHelper

helpers do
	 def current_user
 		 User.find_by(id: session[:user_id])
 	end

	 def logged_in?
 		 !current_user.nil?
 	end

	 def csrf_token
 		 Rack::Protection::AuthenticityToken.token(session)
 	end
end

get '/' do
	 erb :index, layout: :layout
end

get '/about' do
	 erb :about
end

get '/contact' do
	 erb :contact
end
