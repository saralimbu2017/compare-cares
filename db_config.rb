require 'pg'
require 'active_record'

options = {
  adapter: 'postgresql',
  database: 'compare_cares'
}

# ActiveRecord::Base.establish_connection(options)
# ActiveRecord::Base.establish_connection( ENV['DATABASE_URL'] || options)
ActiveRecord::Base.establish_connection(
  ENV["DATABASE_URL"] || {
    adapter:  "postgresql",
    host:     "127.0.0.1",
    database: "compare_cares",   # keep the name your file already uses
    username: ENV.fetch("PGUSER", "postgres"),
    password: ENV["PGPASSWORD"]
  }
)