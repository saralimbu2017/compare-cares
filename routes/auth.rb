get '/signup' do
	 erb :signup, layout: :layout_listings
end

post '/signup' do
	 user = User.new(email: params[:user_email], password: params[:user_password])
	 if user.save
 		 session[:user_id] = user.id
 		 redirect '/services'
 	else
 		 status 422
 		 @errors = user.errors.full_messages
 		 erb :signup, layout: :layout_listings
 	end
end

get '/login' do
	 erb :login, layout: :layout_listings
end

post '/session' do
	 user = User.find_by(email: params[:user_email].to_s.downcase.strip)
	 if user && user.authenticate(params[:user_password])
 		 session[:user_id] = user.id
 		 redirect '/services'
 	else
 		 status 401
 		 @errors = ['Invalid email or password']
 		 erb :login, layout: :layout_listings
 	end
end

delete '/session' do
	 session[:user_id] = nil
	 redirect '/login'
end
