class CreateReviews < ActiveRecord::Migration[8.1]
  def change
    create_table :reviews do |t|
      t.references :aged_care, null: false, foreign_key: { on_delete: :cascade }, index: false
      t.references :user, null: false, foreign_key: { on_delete: :cascade }, index: false
      t.text :body, null: false

      t.timestamps
    end

    add_index :reviews, [:aged_care_id, :user_id], unique: true
    add_check_constraint :reviews, "char_length(body) >= 1 AND char_length(body) <= 1000",
                         name: "reviews_body_length"
  end
end
