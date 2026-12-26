module ReviewSerializer
  module_function

  def call(review)
    {
      id: review.id,
      author_name: review.user.name || "Compare Cares user",
      body: review.body,
      created_at: review.created_at.iso8601
    }
  end
end
