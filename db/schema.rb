# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_12_26_041216) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "aged_care_services", force: :cascade do |t|
    t.bigint "aged_care_id", null: false
    t.bigint "service_id", null: false
    t.index ["aged_care_id", "service_id"], name: "index_aged_care_services_on_aged_care_id_and_service_id", unique: true
    t.index ["service_id"], name: "index_aged_care_services_on_service_id"
  end

  create_table "aged_cares", force: :cascade do |t|
    t.string "name", limit: 200, null: false
    t.string "location", limit: 200, null: false
    t.integer "rating", default: 0, null: false
    t.text "image"
    t.bigint "user_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "street_address", limit: 200
    t.bigint "cost_cents", null: false
    t.string "currency", limit: 3, default: "AUD", null: false
    t.string "status", limit: 20, default: "pending", null: false
    t.index "lower((location)::text)", name: "index_aged_cares_on_lower_location"
    t.index ["status"], name: "index_aged_cares_on_status"
    t.index ["user_id"], name: "index_aged_cares_on_user_id"
    t.check_constraint "cost_cents >= 0", name: "aged_cares_cost_cents_not_negative"
    t.check_constraint "currency::text ~ '^[A-Z]{3}$'::text", name: "aged_cares_currency_iso_code"
    t.check_constraint "status::text = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text])", name: "aged_cares_status_known"
  end

  create_table "reviews", force: :cascade do |t|
    t.bigint "aged_care_id", null: false
    t.bigint "user_id", null: false
    t.text "body", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["aged_care_id", "user_id"], name: "index_reviews_on_aged_care_id_and_user_id", unique: true
    t.check_constraint "char_length(body) >= 1 AND char_length(body) <= 1000", name: "reviews_body_length"
  end

  create_table "services", force: :cascade do |t|
    t.string "name", null: false
    t.index ["name"], name: "index_services_on_name", unique: true
  end

  create_table "users", force: :cascade do |t|
    t.string "email", limit: 200, null: false
    t.string "password_digest", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "account_type", limit: 20, default: "general", null: false
    t.string "name", limit: 100
    t.index ["email"], name: "index_users_on_email", unique: true
    t.check_constraint "account_type::text = ANY (ARRAY['general'::text, 'home'::text, 'admin'::text])", name: "users_account_type_known"
  end

  add_foreign_key "aged_care_services", "aged_cares", on_delete: :cascade
  add_foreign_key "aged_care_services", "services"
  add_foreign_key "aged_cares", "users"
  add_foreign_key "reviews", "aged_cares", on_delete: :cascade
  add_foreign_key "reviews", "users", on_delete: :cascade
end
