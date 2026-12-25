ENV["RACK_ENV"] ||= "development"
require "rspec/core/rake_task"
require "sinatra/activerecord/rake"

RSpec::Core::RakeTask.new(:spec)
task default: :spec

Dir.glob("lib/tasks/*.rake").each { |r| load r }

# sinatra-activerecord provides the standard database tasks:
#   rake db:create db:migrate db:seed      build a database from scratch
#   rake db:drop                           delete it
#   rake db:rollback                       undo the last migration
#   rake db:create_migration NAME=...      start a new migration
# Use RACK_ENV=test to run them against the test database.
namespace :db do
  task :load_config do
    require "./main"
  end
end
