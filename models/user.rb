class User < ActiveRecord::Base
  has_secure_password

  before_validation do
    self.email = email.downcase.strip if email.present?
    self.name  = name.strip           if name.present?
  end

  validates :email, presence: true,
                    length: { maximum: 200 },
                    format: { with: /\A[^@\s]+@[^@\s]+\.[^@\s]+\z/ },
                    uniqueness: { case_sensitive: false }
  validates :password, length: { minimum: 8 }, allow_nil: true
  validates :name, length: { maximum: 100 }, allow_blank: true
  validates :name, presence: true, on: :general_sign_up

  def admin? = account_type == "admin"

  LABELS = { "general" => "a general user", "home" => "an aged care home", "admin" => "an admin" }.freeze

  def account_type_label
    LABELS[account_type]
  end
end
