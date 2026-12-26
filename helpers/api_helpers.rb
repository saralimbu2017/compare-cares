# Reads JSON requests and builds JSON replies for the API.
module ApiHelpers
  def render_json(body, status = 200)
    halt status, body.to_json
  end

  def render_error(code, message, status:)
    halt status, { error: { code: code, message: message } }.to_json
  end

  # The request body as a hash. Stops with a 400 if it isn't a JSON object.
  def json_params
    body = JSON.parse(request.body.read)
    body.is_a?(Hash) ? body : render_invalid_json
  rescue JSON::ParserError
    render_invalid_json
  end

  def render_invalid_json
    render_error("invalid_json", "Request body must be a JSON object", status: 400)
  end

  def require_login
    render_error("not_logged_in", "You must be logged in", status: 401) unless logged_in?
  end

  def require_admin
    require_login
    render_error("not_allowed", "Admins only", status: 403) unless current_user.admin?
  end

  def require_general_user
    require_login
    render_error("not_allowed", "Not allowed", status: 403) unless current_user.account_type == "general"
  end

  # Who is logged in, and the token to send with the next POST, PATCH or DELETE.
  def session_body
    user = current_user
    { user: user && { id: user.id, email: user.email, name: user.name,
                      account_type: user.account_type },
      csrf_token: csrf_token }
  end
end
