require "securerandom"

# Session settings shared by every Sinatra app in this project.
module SessionSettings
  # Used in development and test when SESSION_SECRET isn't set. It's a constant
  # so it stays the same across registrations. It changes on every restart.
  FALLBACK_SECRET = SecureRandom.hex(64)

  def self.registered(app)
    secret = ENV["SESSION_SECRET"].to_s.strip
    raise "SESSION_SECRET env var is not set" if secret.empty? && app.production?

    app.set :sessions, httponly: true, same_site: :lax, secure: app.production?
    app.set :session_secret, secret.empty? ? FALLBACK_SECRET : secret
  end
end
