"""What can travel to the far side of the cut without the writer."""
from dataclasses import dataclass
from fractions import Fraction

from .rulers import Ruler, parse_label, successor


@dataclass(frozen=True)
class Readings:
    answers: tuple

    def read(self, label):
        key = parse_label(label)
        for x, value in self.answers:
            if x == key:
                return value
        raise ValueError("label outside the ruler agreement")


def instrument(scale, length, questions, target, columns):
    if questions[0][0] in ("any", "extend"):
        return Ruler(scale, target[0])
    return Readings(tuple((parse_label(questions[j][1]), Fraction(target[j], length))
                          for j in columns))


@dataclass(frozen=True)
class Reader:
    scale: int
    length: int
    questions: tuple
    source: str | tuple
    reference: Ruler | None
    domain: frozenset
    replies: dict

    def __call__(self, word, tag):
        if (type(word) is not tuple or any(type(x) is not int for x in word)
                or type(tag) is not int or (word, tag) not in self.domain):
            raise ValueError("record or tag outside the ruler agreement")
        if self.source == "supplied":
            ruler = self.reference
        elif self.source == "retained":
            ruler = Ruler(self.scale, word)
        elif self.source == ("rebuild", "key"):
            points = [word[0]]
            for _ in range(self.length-1):
                points.append(successor(self.scale, points[-1]))
            ruler = Ruler(self.scale, tuple(sorted(points)))
        else:
            return self.replies[word, tag]
        if self.questions == (("any",),):
            return ruler
        return Readings(tuple((parse_label(x), ruler.read(x)) for _,x in self.questions))
