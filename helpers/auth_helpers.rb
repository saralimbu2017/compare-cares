# Login helpers shared by the old pages and the API.
module AuthHelpers
  def current_user
    User.find_by(id: session[:user_id])
  end

  def logged_in?
    !current_user.nil?
  end

  def csrf_token
    Rack::Protection::AuthenticityToken.token(session)
  end

  # Empties the session first, so nothing from before login carries over.
  def start_session_for(user)
    session.clear
    session[:user_id] = user.id
  end
end
