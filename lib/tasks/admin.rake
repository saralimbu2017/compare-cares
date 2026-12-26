namespace :admin do
  desc "Promote an existing account to admin. Usage: rake admin:promote EMAIL=you@example.com"
  task promote: :"db:load_config" do
    email = ENV.fetch("EMAIL") { abort "Usage: rake admin:promote EMAIL=you@example.com" }
    user = User.find_by(email: email.downcase.strip)
    abort "No account found for #{email}" unless user
    user.update!(account_type: "admin")
    puts "#{user.email} is now an admin."
  end
end
