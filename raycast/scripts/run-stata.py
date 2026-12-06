"""Runs a do-file in Stata's engine without opening the Stata application.

Usage: python run-stata.py <stata folder> <edition: be|se|mp> <do-file>
"""

import os
import sys

folder, edition, do_file = sys.argv[1:]
sys.path.append(os.path.join(folder, "utilities"))

from pystata import config  # noqa: E402

config.init(edition, splash=False)

from pystata import stata  # noqa: E402

stata.run("set graphics off")
stata.run(f'do "{do_file}"')
