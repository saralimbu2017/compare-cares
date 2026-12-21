module Routes
  module Auth
    def self.registered(app)
      app.get '/signup' do
        erb :signup, layout: :layout_listings
      end

      app.post '/signup' do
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

      app.get '/login' do
        erb :login, layout: :layout_listings
      end

      app.post '/session' do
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

      app.delete '/session' do
        session[:user_id] = nil
        redirect '/login'
      end
    end
  end
end
