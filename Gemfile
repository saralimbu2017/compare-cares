source 'https://rubygems.org'

ruby "3.4.13"   # change this to match your `ruby -v`

gem "sinatra", "~> 4.2"
gem "puma"
gem "rackup"
gem "pg"
gem "activerecord"
gem "sinatra-activerecord"   # database.yml + rake db:* tasks
gem "rake"                   # runs those tasks, also in production for migrations
gem "bcrypt"
gem "httparty"
gem "dotenv"
gem "erubi"

group :development, :test do
  gem "rubocop", require: false
  gem "rubocop-rspec", require: false
  gem "rubocop-performance", require: false
  gem "erb_lint", require: false
end

group :test do
  gem "rspec"
  gem "rack-test"
  gem "webmock"
end
gem "bundler-audit", ">= 0.9.3", groups: [:development, :test], require: false
