class Review < ActiveRecord::Base
  belongs_to :aged_care
  belongs_to :user

  before_validation { self.body = body.strip if body.present? }

  validates :body, presence: true, length: { maximum: 1000 }

  def self.human_attribute_name(attribute, options = {})
    attribute.to_s == "body" ? "Review" : super
  end
end
