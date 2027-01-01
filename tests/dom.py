"""Export the built static structure for the narrow mock-bridge interaction tests."""
from html.parser import HTMLParser
from pathlib import Path
import json

class Tree(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack, self.items, self.ids = [], [], set()
    def handle_starttag(self, tag, attrs):
        mapping = {k: v or "" for k, v in attrs}
        if "id" in mapping:
            assert mapping["id"] not in self.ids
            self.ids.add(mapping["id"])
        self.items.append([tag, mapping, self.stack[-1] if self.stack else -1])
        if tag not in {"input", "img", "link", "meta", "br", "hr"}:
            self.stack.append(len(self.items)-1)
    def handle_endtag(self, tag):
        assert self.items[self.stack.pop()][0] == tag

tree = Tree()
tree.feed(Path("dist/index.html").read_text(encoding="utf-8"))
assert not tree.stack
print(json.dumps(tree.items))
