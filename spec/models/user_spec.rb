RSpec.describe User do
  it "is valid with an email and a password of 8+ characters" do
    expect(User.new(email: "sara@example.com", password: "password123")).to be_valid
  end

  it "stores a bcrypt digest, never the plain password" do
    user = User.create!(email: "sara@example.com", password: "password123")

    expect(user.password_digest).not_to include("password123")
    expect(user.authenticate("password123")).to eq(user)
    expect(user.authenticate("wrong-password")).to be(false)
  end

  it "normalises the email to lower case without spaces" do
    user = User.create!(email: "  Sara@Example.COM ", password: "password123")
    expect(user.email).to eq("sara@example.com")
  end

  it "requires a well-formed email" do
    user = User.new(email: "not-an-email", password: "password123")
    expect(user).not_to be_valid
    expect(user.errors[:email]).to be_present
  end

  it "rejects a duplicate email regardless of case" do
    User.create!(email: "sara@example.com", password: "password123")
    duplicate = User.new(email: "SARA@example.com", password: "password123")

    expect(duplicate).not_to be_valid
    expect(duplicate.errors[:email]).to include("has already been taken")
  end

  it "rejects passwords shorter than 8 characters" do
    user = User.new(email: "sara@example.com", password: "short")
    expect(user).not_to be_valid
    expect(user.errors[:password]).to be_present
  end
end
