import unittest

from telegram_message import build_message


class TelegramMessageTests(unittest.TestCase):
    def test_includes_only_updated_apps_and_all_platform_versions(self):
        message = build_message([
            "LocalSend: Windows, Android v1.19.0 | Linux v1.18.0 | macOS v1.19.0",
            "DuckDuckGo: Android v5.305.0",
        ], {"LocalSend": "📤", "DuckDuckGo": "🦆", "OtherApp": "📦"})

        self.assertIn("LocalSend</b> <code>1.19.0</code>", message)
        self.assertIn("Linux</b>\n• 📤 <b>LocalSend</b> <code>1.18.0</code>", message)
        self.assertIn("DuckDuckGo</b> <code>5.305.0</code>", message)
        self.assertNotIn("OtherApp", message)
        self.assertEqual(message.count("<b>LocalSend</b>"), 4)

    def test_escapes_app_names_and_versions_for_html(self):
        message = build_message(["A&B: Android v1<2"], {"A&B": "📦"})
        self.assertIn("A&amp;B", message)
        self.assertIn("1&lt;2", message)

    def test_rejects_entries_without_a_version(self):
        with self.assertRaises(ValueError):
            build_message(["LocalSend: Windows, Android"], {})

    def test_rejects_an_empty_update_summary(self):
        with self.assertRaises(ValueError):
            build_message(["", "  "], {})


if __name__ == "__main__":
    unittest.main()
