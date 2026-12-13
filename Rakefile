require "rspec/core/rake_task"

RSpec::Core::RakeTask.new(:spec)
task default: :spec

namespace :db do
  desc "Create the tables (drops existing ones). Use RACK_ENV=test for the test database."
  task :schema do
    require_relative "db_config"
    ActiveRecord::Base.connection.execute(File.read("schema.sql"))
    puts "Loaded schema.sql into #{ActiveRecord::Base.connection.current_database}"
  end

  desc "Load sample aged care facilities"
  task :seed do
    require_relative "db_config"
    ActiveRecord::Base.connection.execute(File.read("seeds.sql"))
    puts "Loaded seeds.sql into #{ActiveRecord::Base.connection.current_database}"
  end

  desc "Recreate the tables and load sample data"
  task setup: [:schema, :seed]
end
