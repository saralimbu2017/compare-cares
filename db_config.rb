require "pg"
require "active_record"

env = ENV.fetch("RACK_ENV", "development")
default_db = env == "test" ? "compare_cares_test" : "compare_cares"

ActiveRecord::Base.establish_connection(
  ENV["DATABASE_URL"] || {
    adapter:  "postgresql",
    host:     ENV.fetch("PGHOST", "127.0.0.1"),
    port:     ENV.fetch("PGPORT", 5432),
    database: ENV.fetch("PGDATABASE", default_db),
    username: ENV.fetch("PGUSER", "postgres"),
    password: ENV["PGPASSWORD"]
  }
)