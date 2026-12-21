

require './main'

map("/api/v1") { run Api::V1 }
run Sinatra::Application
