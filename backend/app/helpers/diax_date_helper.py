from datetime import datetime, timedelta


class DiaxDateParser:
    """
    Parser dat specyficznych dla Diax:
    - 'dzisiaj o HH:MM'
    - 'wczoraj o HH:MM'
    """

    DATE_FMT_DISPLAY = "%Y-%m-%d"
    DATE_FMT_ISO = "%Y-%m-%d"

    def __init__(self, raw_date: str, now: datetime | None = None):
        self.raw_date = raw_date or ""
        self.now = now or datetime.now()

        self._resolved_date: datetime | None = None

    def parse(self) -> "DiaxDateParser":
        """Rozpoznaje datę logiczną"""
        lowered = self.raw_date.lower()

        if "dzisiaj" in lowered:
            self._resolved_date = self.now
        elif "wczoraj" in lowered:
            self._resolved_date = self.now - timedelta(days=1)
        else:
            self._resolved_date = None

        return self

    @property
    def date_beauty(self) -> str:
        """String do wyświetlania dla ludzi"""
        if not self._resolved_date:
            return self.raw_date

        formatted = self._resolved_date.strftime(self.DATE_FMT_DISPLAY)
        return f"{self.raw_date} ({formatted})"

    @property
    def date_iso(self) -> str:
        """Data w formacie ISO (YYYY-MM-DD)"""
        if not self._resolved_date:
            return ""

        return self._resolved_date.strftime(self.DATE_FMT_ISO)

    @property
    def date_raw(self) -> str:
        """Oryginalna data z JSON"""
        return self.raw_date