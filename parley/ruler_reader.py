"""What can travel to the far side of the cut without the writer."""
from bisect import bisect_left
from dataclasses import dataclass
from fractions import Fraction
from operator import itemgetter

from .calibration import damaged
from .rulers import Ruler, parse_label, successor


@dataclass(frozen=True, slots=True)
class Survivor:
    index: int
    count: int


@dataclass(frozen=True, slots=True)
class Bands:
    counts: tuple

    def keep(self, index):
        if type(index) is not int or not 0 <= index < len(self.counts):
            raise ValueError("unknown band")
        return Survivor(index, self.counts[index])


@dataclass(frozen=True, slots=True)
class Readings:
    answers: tuple

    def read(self, label):
        key = parse_label(label)
        for x, value in self.answers:
            if x == key:
                return value
        raise ValueError("label outside the ruler agreement")


@dataclass(frozen=True, slots=True)
class Estimate:
    """A numerical promise only. No update or claim of an actual lap."""
    _curve: Ruler

    def read(self, label):
        return self._curve.read(label)

    def read_cut(self, tick):
        return self._curve.read_cut(tick)


def instrument(scale, length, questions, target, columns):
    if questions[0][0] == "within":
        return Estimate(Ruler(scale, target[0]))
    if questions[0][0] in ("any", "extend"):
        return Ruler(scale, target[0])
    return Readings(tuple((parse_label(questions[j][1]), Fraction(target[j], length))
                          for j in columns))


@dataclass(frozen=True, slots=True)
class Reader:
    scale: int
    length: int
    questions: tuple
    source: str | tuple
    reference: Ruler | None
    domain: frozenset
    replies: tuple

    def __call__(self, word, tag):
        if damaged(self.source):
            if type(word) is not Survivor:
                raise ValueError("expected one identified surviving band")
            word = word.index, word.count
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
            i = bisect_left(self.replies, (word, tag), key=itemgetter(0))
            return self.replies[i][1]
        if self.questions == (("any",),):
            return ruler
        return Readings(tuple((parse_label(x), ruler.read(x)) for _,x in self.questions))
