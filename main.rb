require 'dotenv/load'
require 'sinatra/base'
require 'erubi'
require 'sinatra/activerecord'
require_relative 'models/aged_care'
require_relative 'models/aged_care_service'
require_relative 'models/home_sign_up'
require_relative 'models/review'
require_relative 'models/service'
require_relative 'models/user'
require_relative 'config/session_settings'
require_relative 'helpers/auth_helpers'
require_relative 'routes/auth'
require_relative 'routes/listings'
require_relative 'routes/compare'
require_relative 'routes/compare_graph'
require_relative 'routes/details'
require_relative 'routes/services'
require_relative 'api/v1'
require 'httparty'
require_relative 'helpers/money_helper'

class CompareCares < Sinatra::Base
  register Sinatra::ActiveRecordExtension
  register SessionSettings

  use Rack::Protection::AuthenticityToken unless test?
  set :method_override, true
  set :erb, escape_html: true

  helpers MoneyHelper, AuthHelpers

  register Routes::Auth
  register Routes::Listings
  register Routes::Compare
  register Routes::CompareGraph
  register Routes::Details
  register Routes::Services

  get '/' do
    erb :index, layout: :layout
  end

  get '/about' do
    erb :about
  end

  get '/contact' do
    erb :contact
  end
end
