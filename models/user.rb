class User < ActiveRecord::Base
  has_secure_password

  before_validation { self.email = email.downcase.strip if email.present? }

  validates :email, presence: true,
                    format: { with: /\A[^@\s]+@[^@\s]+\.[^@\s]+\z/ },
                    uniqueness: { case_sensitive: false }
  validates :password, length: { minimum: 8 }, allow_nil: true

  def admin? = account_type == "admin"
end
