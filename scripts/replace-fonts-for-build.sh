#!/bin/bash
# Временная замена Inter_Tight на системные шрифты для build

find src -name "*.tsx" -o -name "*.ts" | xargs sed -i.bak 's/from '\''next\/font\/google'\''/from '\''.\/scripts\/font-mock'\''/g'
find src -name "*.tsx" -o -name "*.ts" | xargs sed -i.bak 's/from "next\/font\/google"/from ".\/scripts\/font-mock"/g'
